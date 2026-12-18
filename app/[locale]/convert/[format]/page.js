import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/lib/site";
import { getTool } from "@/lib/tools";
import ToolCard from "@/components/ToolCard";
import { getUi, localePath, locales, localizedTool } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { FORMAT_INFO, allPairs, hubFormats, pairsForFormat } from "@/lib/converters-v8";
import { Icon } from "@/components/icons";

// Format hub pages: /convert/mp3-converter etc. — every conversion
// from and to one format, in all 6 languages, with schema and
// hreflang. This is the hub-and-spoke internal linking that makes
// each pair page discoverable.
export function generateStaticParams() {
  return locales.flatMap((locale) => hubFormats.map((format) => ({ locale, format: `${format}-converter` })));
}
export const dynamicParams = false;

const formatFromParam = (param) => (param.endsWith("-converter") ? param.slice(0, -"-converter".length) : null);

const HUB_TEXT = {
  en: { title: (f) => `${f} Converter — All Conversions`, desc: (f, info) => `Convert ${f} files free online and turn other formats into ${f}. ${f} is ${info.desc}. Private, unlimited, no sign-up.`, from: (f) => `Convert from ${f}`, to: (f) => `Convert to ${f}`, other: "Other format converters", intro: (f, info) => `${f} is ${info.desc} — ideal for ${info.use}. Pick a conversion below: every tool is free, unlimited and runs entirely in your browser, so your files are never uploaded and there is no daily cap.`, related: "Related conversions" },
  ur: { title: (f) => `${f} کنورٹر — تمام تبدیلیاں`, desc: (f) => `${f} فائلیں مفت تبدیل کریں اور دوسرے فارمیٹس کو ${f} میں بدلیں — نجی، لامحدود، بغیر سائن اپ کے۔`, from: (f) => `${f} سے تبدیل کریں`, to: (f) => `${f} میں تبدیل کریں`, other: "دوسرے فارمیٹ کنورٹرز", intro: (f) => `نیچے اپنی تبدیلی چنیں: ہر ٹول مفت اور لامحدود ہے اور مکمل طور پر آپ کے براؤزر میں چلتا ہے، اس لیے فائلیں کبھی اپ لوڈ نہیں ہوتیں۔`, related: "متعلقہ تبدیلیاں" },
  ar: { title: (f) => `محول ${f} — كل التحويلات`, desc: (f) => `حوّل ملفات ${f} مجانًا وحوّل الصيغ الأخرى إلى ${f} — بخصوصية وبلا حدود وبلا تسجيل.`, from: (f) => `التحويل من ${f}`, to: (f) => `التحويل إلى ${f}`, other: "محولات صيغ أخرى", intro: (f) => `اختر التحويل أدناه: كل أداة مجانية وبلا حدود وتعمل بالكامل في متصفحك، فلا تُرفع ملفاتك أبدًا.`, related: "تحويلات ذات صلة" },
  fr: { title: (f) => `Convertisseur ${f} — toutes les conversions`, desc: (f, info) => `Convertissez vos fichiers ${f} gratuitement et transformez d'autres formats en ${f}. Privé, illimité, sans inscription.`, from: (f) => `Convertir depuis ${f}`, to: (f) => `Convertir en ${f}`, other: "Autres convertisseurs de format", intro: (f) => `Choisissez une conversion ci-dessous : chaque outil est gratuit, illimité et fonctionne entièrement dans votre navigateur — vos fichiers ne sont jamais envoyés.`, related: "Conversions associées" },
  es: { title: (f) => `Conversor ${f} — todas las conversiones`, desc: (f) => `Convierte archivos ${f} gratis y transforma otros formatos a ${f}. Privado, ilimitado y sin registro.`, from: (f) => `Convertir desde ${f}`, to: (f) => `Convertir a ${f}`, other: "Otros conversores de formato", intro: (f) => `Elige una conversión abajo: cada herramienta es gratis, ilimitada y funciona en tu navegador, así que tus archivos nunca se suben.`, related: "Conversiones relacionadas" },
  "roman-urdu": { title: (f) => `${f} Converter — Saari Conversions`, desc: (f) => `${f} files muft convert karein aur doosray formats ko ${f} mein badlein — niji, unlimited, baghair sign-up ke.`, from: (f) => `${f} se convert karein`, to: (f) => `${f} mein convert karein`, other: "Doosray format converters", intro: (f) => `Neeche apni conversion chunein: har tool muft aur unlimited hai aur mukammal browser mein chalta hai, files kabhi upload nahi hotin.`, related: "Related conversions" },
};

export async function generateMetadata({ params }) {
  const { locale, format: param } = await params;
  const format = formatFromParam(param);
  const info = FORMAT_INFO[format];
  if (!info) return {};
  const text = HUB_TEXT[locale] || HUB_TEXT.en;
  return pageMetadata({
    locale,
    path: `/convert/${format}-converter`,
    title: text.title(info.label),
    description: text.desc(info.label, info),
    keywords: [`${format} converter`, `convert ${format} online`, `${format} converter free`],
  });
}

export default async function HubPage({ params }) {
  const { locale, format: param } = await params;
  const format = formatFromParam(param);
  const info = FORMAT_INFO[format];
  if (!info || !hubFormats.includes(format)) notFound();
  const t = getUi(locale);
  const text = HUB_TEXT[locale] || HUB_TEXT.en;
  const lp = (path) => localePath(locale, path);
  const { from, to } = pairsForFormat(format);
  // Some formats genuinely convert one way only with the tools
  // that exist (e.g. nothing produces HEIC/TIFF, nothing reads
  // WOFF2 back). Instead of leaving those hubs half-empty, show
  // same-kind conversions (image → image, archive → archive…)
  // that are not already listed above. No invented direction is
  // claimed: the heading is "Related conversions", not
  // "Convert to/from …".
  const shown = new Set([...from, ...to].map((p) => p.slug));
  const related = [];
  if (!from.length || !to.length) {
    for (const p of allPairs) {
      if (shown.has(p.slug)) continue;
      if (FORMAT_INFO[p.from]?.kind !== info.kind && FORMAT_INFO[p.to]?.kind !== info.kind) continue;
      shown.add(p.slug);
      related.push(p);
      if (related.length >= 8) break;
    }
  }
  const toolsFor = (pairs) => pairs.map((p) => getTool(p.slug)).filter(Boolean);
  const url = absoluteUrl(locale, `/convert/${format}-converter`);

  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage",
      name: text.title(info.label), url, inLanguage: locale,
      description: text.desc(info.label, info),
      isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: [...from, ...to].map((p, i) => ({
          "@type": "ListItem", position: i + 1,
          name: localizedTool(getTool(p.slug) || { name: p.slug, shortDesc: "" }, locale).name,
          url: absoluteUrl(locale, `/tools/${p.slug}`),
        })),
      },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(locale, "/") },
        { "@type": "ListItem", position: 2, name: text.title(info.label), item: url },
      ],
    },
  ];

  const Section = ({ heading, pairs }) => pairs.length ? (
    <section className="section" aria-label={heading}>
      <h2>{heading}</h2>
      <div className="grid">
        {toolsFor(pairs).map((tool) => <ToolCard key={tool.slug} tool={tool} locale={locale} showCategory />)}
      </div>
    </section>
  ) : null;

  return (
    <div className="container">
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      ))}
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link href={lp("/")}><Icon name="home" size={15} /> {t.home}</Link>
        <span className="sep" aria-hidden="true">›</span>
        <span aria-current="page">{text.title(info.label)}</span>
      </nav>
      <div className="page-hero">
        <h1>{text.title(info.label)}</h1>
        <p>{text.intro(info.label, info)}</p>
      </div>
      <Section heading={text.from(info.label)} pairs={from} />
      <Section heading={text.to(info.label)} pairs={to} />
      <Section heading={text.related || HUB_TEXT.en.related} pairs={related} />
      <section className="section" aria-label={text.other}>
        <h2>{text.other}</h2>
        <div className="hub-format-grid">
          {hubFormats.filter((f) => f !== format).map((f) => (
            <div key={f} className="hub-format-item">
              <span className="side-tool-text">
                <Link href={lp(`/convert/${f}-converter`)} className="cl side-tool-name">{text.title(FORMAT_INFO[f].label)}</Link>
                <span className="side-tool-desc">{FORMAT_INFO[f].use}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
