import Link from "next/link";
import site from "@/lib/site";
import { categories, tools } from "@/lib/tools";
import { getUi, localePath, localizedCategory } from "@/lib/i18n";
import { HeaderSearch, LanguageSwitcher, MobileLanguageList, MobileNav, PaletteButton, ThemeToggle } from "./ui-client";
import { CategoryIcon, Icon, LogoMark } from "./icons";

export default function Header({ locale = "en" }) {
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href={lp("/")} className="logo" aria-label={`${site.name} — ${t.home}`}>
          <LogoMark />
          <span className="logo-word"><strong>HamzixTech</strong><span className="logo-studio">Studio</span></span>
        </Link>
        <MobileNav menuLabel={t.menu} closeLabel={t.closeMenu} navLabel={t.mainNav}>
          <div className="nav-dropdown">
            <button type="button" className="nav-drop-btn" aria-haspopup="true">
              {t.allTools} ({tools.length}) <Icon name="chevronDown" size={16} />
            </button>
            <div className="nav-drop-menu">
              {categories.map((c) => (
                <Link key={c.slug} href={lp(`/category/${c.slug}`)}>
                  <span className="nav-cat-icon" data-cat={c.slug} aria-hidden="true"><CategoryIcon slug={c.slug} size={17} /></span> {localizedCategory(c, locale).name}
                </Link>
              ))}
            </div>
          </div>
          <Link href={lp("/blog")}>{t.blog}</Link>
          <Link href={lp("/about")}>{t.about}</Link>
          <Link href={lp("/contact")}>{t.contact}</Link>
          <Link href={lp("/hire-us")}>{t.pages["hire-us"] || "Hire Us"}</Link>
          <MobileLanguageList locale={locale} label={t.language} />
        </MobileNav>
        <HeaderSearch action={lp("/")} label={t.searchLabel} placeholder={t.searchLabel} locale={locale} />
<PaletteButton label={t.searchLabel} />
        <div className="header-actions">
          <LanguageSwitcher locale={locale} label={t.language} />
          <ThemeToggle darkLabel={t.darkMode} lightLabel={t.lightMode} />
        </div>
      </div>
    </header>
  );
}
