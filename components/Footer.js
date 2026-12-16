import Link from "next/link";
import site from "@/lib/site";
import { categories, getTool, popularSlugs } from "@/lib/tools";
import { getUi, localeNames, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { InstallButton, NewsletterForm } from "./ui-client";
import { CategoryIcon, Icon, LogoMark } from "./icons";

export default function Footer({ locale = "en" }) {
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  const popular = popularSlugs.map(getTool).filter(Boolean);
  const year = new Date().getFullYear();
  const companyLinks = [
    ["about", t.pages.about],
    ["contact", t.pages.contact],
    ["blog", t.pages.blog],
    ["changelog", t.pages.changelog],
    ["faq", t.pages.faq],
    ["privacy", t.pages.privacy],
    ["terms", t.pages.terms],
    ["disclaimer", t.pages.disclaimer],
    ["cookie-policy", t.pages["cookie-policy"]],
    ["dmca", t.pages.dmca],
    ["sitemap-page", t.pages["sitemap-page"]],
    ["hire-us", t.pages["hire-us"]],
    ["advertise", t.pages.advertise],
    ["roadmap", t.pages.roadmap],
    ["status", t.pages.status],
    ["brand", t.pages.brand],
    ["glossary", t.pages.glossary],
    ["security", t.pages.security],
    ["comparison", t.pages.comparison],
    ["accessibility", t.pages.accessibility],
    ["student-tools", t.pages["student-tools"]],
    ["youtuber-tools", t.pages["youtuber-tools"]],
    ["business-tools", t.pages["business-tools"]],
    ["pakistan-tools", t.pages["pakistan-tools"]],
  ];
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link href={lp("/")} className="logo footer-logo">
            <LogoMark />
            <span>{site.name}</span>
          </Link>
          <p>{t.footerText}</p>
          <p>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
          <h4>{t.newsletterTitle}</h4>
          <p>{t.newsletterText}</p>
          <InstallButton label={t.installApp} />
          <NewsletterForm
            email={site.email}
            labels={{ emailPlaceholder: t.emailPlaceholder, subscribe: t.subscribe }}
          />
        </div>

        <nav className="footer-col-cats" data-aos="fade-up" aria-label={t.categories}>
          <h4>{t.categories}</h4>
          <ul>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={lp(`/category/${c.slug}`)}>
                  <span className="footer-cat-icon" data-cat={c.slug} aria-hidden="true"><CategoryIcon slug={c.slug} size={15} /></span> {localizedCategory(c, locale).name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col-popular" data-aos="fade-up" aria-label={t.popularTools}>
          <h4>{t.popularTools}</h4>
          <ul>
            {popular.map((tool) => (
              <li key={tool.slug}>
                <Link href={lp(`/tools/${tool.slug}`)}>{localizedTool(tool, locale).name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col-company" data-aos="fade-up" aria-label={t.company}>
          <h4>{t.company}</h4>
          <ul>
            {companyLinks.map(([slug, label]) => (
              <li key={slug}>
                <Link href={lp(`/${slug}`)}>{label}</Link>
              </li>
            ))}
            <li><Link href="/sitemap.xml">XML Sitemap</Link></li>
          </ul>
        </nav>

        <nav className="footer-col-langs" data-aos="fade-up" aria-label={t.languages}>
          <h4>{t.languages}</h4>
          <ul>
            {locales.map((code) => (
              <li key={code}>
                <Link href={localePath(code, "/")} hrefLang={code}>
                  <Icon name="globe" size={15} /> {localeNames[code]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <span>© {year} {site.name}. {t.rights}</span>
          <span>{t.dataStays}</span>
        </div>
      </div>
    </footer>
  );
}
