import Link from "next/link";
import site from "@/lib/site";
import { categories, tools, toolsByCategory } from "@/lib/tools";
import { getUi, localePath, localizedCategory } from "@/lib/i18n";
import { HeaderNav, HeaderSearch, LanguageSwitcher, MobileLanguageList, PaletteButton, ThemeToggle } from "./ui-client";
import { LogoMark } from "./icons";

// v7 header: logo | nav (click/tap All-Tools dropdown with
// counts + active tab) | search field (icon -> palette on
// smaller screens, so search exists at every size) | language
// + theme. Mobile: one compact row, panel menu with a
// 2-column category grid and a 48px language list.
export default function Header({ locale = "en" }) {
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  const navCategories = categories.map((c) => ({
    slug: c.slug,
    name: localizedCategory(c, locale).name,
    href: lp(`/category/${c.slug}`),
    count: toolsByCategory(c.slug).length,
  }));
  const navLinks = [
    { key: "blog", label: t.blog, href: lp("/blog"), match: "/blog" },
    { key: "about", label: t.about, href: lp("/about"), match: "/about" },
    { key: "contact", label: t.contact, href: lp("/contact"), match: "/contact" },
    { key: "hire-us", label: t.pages["hire-us"] || "Hire Us", href: lp("/hire-us"), match: "/hire-us" },
  ];
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href={lp("/")} className="logo" aria-label={`${site.name} — ${t.home}`}>
          <LogoMark idSuffix="header" />
          <span className="logo-word"><strong>HamzixTech</strong><span className="logo-studio">Studio</span></span>
        </Link>
        <HeaderNav
          categories={navCategories}
          links={navLinks}
          allToolsLabel={t.allTools}
          toolsCount={tools.length}
          menuLabel={t.menu}
          closeLabel={t.closeMenu}
          navLabel={t.mainNav}
        >
          <MobileLanguageList locale={locale} label={t.language} />
        </HeaderNav>
        <HeaderSearch
          action={lp("/")}
          label={t.searchLabel}
          placeholder={t.searchLabel}
          locale={locale}
          labels={{ recentSearches: t.recentSearches, clearRecent: t.clearRecent, clearSearch: t.clearSearch }}
        />
        <PaletteButton label={t.searchLabel} />
        <div className="header-actions">
          <LanguageSwitcher locale={locale} label={t.language} />
          <ThemeToggle
            darkLabel={t.darkMode}
            lightLabel={t.lightMode}
            autoLabel={t.themeAuto}
            themeLight={t.themeLight}
            themeDark={t.themeDark}
          />
        </div>
      </div>
    </header>
  );
}
