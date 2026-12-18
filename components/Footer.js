import Link from "next/link";
import site from "@/lib/site";
import { categories, getTool, popularSlugs, tools, toolsByCategory } from "@/lib/tools";
import { getUi, langTagFor, localeNames, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { InstallButton, NewsletterForm } from "./ui-client";
import { CategoryIcon, Icon, LogoMark } from "./icons";

export default function Footer({ locale = "en" }) {
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  const popular = popularSlugs.map(getTool).filter(Boolean);
  const newSlugs = new Set(tools.slice(-24).map((tool) => tool.slug));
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
    // t.pages has no accessibility label; it lives at t.accessibility.
    ["accessibility", t.pages.accessibility || t.accessibility],
    ["student-tools", t.pages["student-tools"]],
    ["youtuber-tools", t.pages["youtuber-tools"]],
    ["business-tools", t.pages["business-tools"]],
    ["pakistan-tools", t.pages["pakistan-tools"]],
  ];
  return (
    <footer className="site-footer">
      <div className="footer-newsletter">
        <div className="footer-newsletter-text">
          <p className="fh">{t.newsletterTitle}</p>
          <p>{t.newsletterText}</p>
        </div>
        <NewsletterForm
          email={site.email}
          labels={{ emailPlaceholder: t.emailPlaceholder, subscribe: t.subscribe }}
        />
      </div>
      <div className="footer-grid">
        <div className="footer-brand">
          <Link href={lp("/")} className="logo footer-logo">
            <LogoMark idSuffix="footer" />
            <span>{site.name}</span>
          </Link>
          <p>{t.footerText}</p>
          <p>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
          <p className="footer-trust">{t.dataStays}</p>
          <InstallButton label={t.installApp} />
        </div>

        <nav className="footer-col-cats" data-aos="fade-up" aria-label={t.categories}>
          <p className="fh">{t.categories}</p>
          <ul>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={lp(`/category/${c.slug}`)}>
                  <span className="footer-cat-icon" data-cat={c.slug} aria-hidden="true"><CategoryIcon slug={c.slug} size={15} /></span>
                  <span className="footer-link-name">{localizedCategory(c, locale).name}</span>
                  <span className="footer-count">{toolsByCategory(c.slug).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col-popular" data-aos="fade-up" aria-label={t.popularTools}>
          <p className="fh">{t.popularTools}</p>
          <ul>
            {popular.map((tool) => (
              <li key={tool.slug}>
                <Link href={lp(`/tools/${tool.slug}`)}>
                  <span className="footer-link-name">{localizedTool(tool, locale).name}</span>
                  {newSlugs.has(tool.slug) ? <span className="new-badge new-badge-footer">{t.newBadge}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col-company" data-aos="fade-up" aria-label={t.company}>
          <p className="fh">{t.company}</p>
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
          <p className="fh">{t.languages}</p>
          <ul>
            {locales.map((code) => (
              <li key={code}>
                <Link href={localePath(code, "/")} hrefLang={langTagFor(code)}>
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
          <nav className="footer-sitemap-links" aria-label={t.pages["sitemap-page"]}>
            <Link href={lp("/sitemap-page")}>{t.pages["sitemap-page"]}</Link>
            <Link href="/sitemap.xml">XML Sitemap</Link>
            <Link href="/feed.xml">RSS</Link>
            <Link href={lp("/blog")}>{t.blog}</Link>
            <Link href={lp("/changelog")}>{t.pages.changelog}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
