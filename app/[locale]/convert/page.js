import Link from "next/link";
import site from "@/lib/site";
import { getUi, localePath, locales } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { FORMAT_INFO, hubFormats, pairsForFormat } from "@/lib/converters-v8";
import { Icon } from "@/components/icons";

// /convert — index of every format hub.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export const dynamicParams = false;

const TEXT = {
  en: { title: "File Converter — All Formats", desc: "Convert audio, video, image, PDF, e-book, archive, font and spreadsheet files free online. Private, unlimited, no sign-up — files never uploaded.", intro: "Every format converter in one place. Pick a format to see all conversions from and to it — each tool is free, unlimited and runs in your browser." },
  ur: { title: "فائل کنورٹر — تمام فارمیٹس", desc: "آڈیو، ویڈیو، تصویر، PDF اور دستاویزات مفت تبدیل کریں — نجی، لامحدود، بغیر سائن اپ کے۔", intro: "تمام فارمیٹ کنورٹرز ایک جگہ۔ فارمیٹ چنیں اور اس کی تمام تبدیلیاں دیکھیں۔" },
  ar: { title: "محول الملفات — كل الصيغ", desc: "حوّل الصوت والفيديو والصور وPDF والمستندات مجانًا — بخصوصية وبلا حدود وبلا تسجيل.", intro: "كل محولات الصيغ في مكان واحد. اختر صيغة لرؤية كل التحويلات منها وإليها." },
  fr: { title: "Convertisseur de fichiers — tous formats", desc: "Convertissez audio, vidéo, images, PDF et documents gratuitement. Privé, illimité, sans inscription.", intro: "Tous les convertisseurs de format au même endroit. Choisissez un format pour voir toutes ses conversions." },
  es: { title: "Conversor de archivos — todos los formatos", desc: "Convierte audio, vídeo, imágenes, PDF y documentos gratis. Privado, ilimitado y sin registro.", intro: "Todos los conversores de formato en un solo lugar. Elige un formato para ver todas sus conversiones." },
  "roman-urdu": { title: "File Converter — Tamam Formats", desc: "Audio, video, image, PDF aur documents muft convert karein — niji, unlimited, baghair sign-up ke.", intro: "Tamam format converters ek jagah. Format chunein aur us ki tamam conversions dekhein." },
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const text = TEXT[locale] || TEXT.en;
  return pageMetadata({ locale, path: "/convert", title: text.title, description: text.desc, keywords: ["file converter", "convert files online free", "online converter"] });
}

export default async function ConvertIndex({ params }) {
  const { locale } = await params;
  const t = getUi(locale);
  const text = TEXT[locale] || TEXT.en;
  const lp = (path) => localePath(locale, path);
  return (
    <div className="container">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link href={lp("/")}><Icon name="home" size={15} /> {t.home}</Link>
        <span className="sep" aria-hidden="true">›</span>
        <span aria-current="page">{text.title}</span>
      </nav>
      <div className="page-hero">
        <h1>{text.title}</h1>
        <p>{text.intro}</p>
      </div>
      <section className="section" aria-label={text.title}>
        <div className="hub-format-grid">
          {hubFormats.map((f) => {
            const { from, to } = pairsForFormat(f);
            return (
              <Link key={f} href={lp(`/convert/${f}-converter`)} className="side-tool-link">
                <span className="side-tool-text">
                  <span className="side-tool-name">{FORMAT_INFO[f].label} Converter</span>
                  <span className="side-tool-desc">{from.length + to.length} conversions · {FORMAT_INFO[f].use}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
      <p className="hint">{site.name} — {t.privateFreeText ? "" : ""}100% free, no sign-up, files stay in your browser.</p>
    </div>
  );
}
