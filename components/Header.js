import Link from "next/link";
import site from "@/lib/site";
import { categories, tools } from "@/lib/tools";
import { getUi, localePath, localizedCategory } from "@/lib/i18n";
import { HeaderSearch, LanguageSwitcher, MobileNav, ThemeToggle } from "./ui-client";

export default function Header({ locale = "en" }) {
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href={lp("/")} className="logo" aria-label={`${site.name} — ${t.home}`}>
          <span className="logo-mark" aria-hidden="true">🧰</span>
          <span>{site.name}</span>
        </Link>
        <MobileNav menuLabel={t.menu} closeLabel={t.closeMenu}>
          <div className="nav-dropdown">
            <button type="button" className="nav-drop-btn" aria-haspopup="true">
              🧰 {t.allTools} ({tools.length}) ▾
            </button>
            <div className="nav-drop-menu">
              {categories.map((c) => (
                <Link key={c.slug} href={lp(`/category/${c.slug}`)}>
                  <span aria-hidden="true">{c.icon}</span> {localizedCategory(c, locale).name}
                </Link>
              ))}
            </div>
          </div>
          <Link href={lp("/blog")}>📚 {t.blog}</Link>
          <Link href={lp("/about")}>{t.about}</Link>
          <Link href={lp("/contact")}>{t.contact}</Link>
        </MobileNav>
        <HeaderSearch action={lp("/")} label={t.searchLabel} placeholder={t.searchLabel} />
        <div className="header-actions">
          <LanguageSwitcher locale={locale} label={t.language} />
          <ThemeToggle darkLabel={t.darkMode} lightLabel={t.lightMode} />
        </div>
      </div>
    </header>
  );
}
