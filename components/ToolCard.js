import Link from "next/link";
import { getCategory } from "@/lib/tools";
import { getUi, localePath, localizedCategory, localizedTool } from "@/lib/i18n";
import { FavoriteButton } from "./personal-tools";
import { CategoryIcon, Icon } from "./icons";

export default function ToolCard({ tool, locale = "en", showCategory = false }) {
  const t = getUi(locale);
  const category = getCategory(tool.category);
  const local = localizedTool(tool, locale);
  return (
    <article className="tool-card">
      <FavoriteButton
        slug={tool.slug}
        labels={{
          add: t.addFavorite,
          remove: t.removeFavorite,
          saved: t.favoriteSaved,
          removed: t.favoriteRemoved,
        }}
      />
      <Link href={localePath(locale, `/tools/${tool.slug}`)} className="tool-card-main">
        <span className="icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={23} /></span>
        {showCategory && category ? (
          <span className="badge" data-cat={tool.category}>{localizedCategory(category, locale).name}</span>
        ) : null}
        <h3>{local.name}</h3>
        <p>{local.desc}</p>
        <span className="go">{t.useTool} <Icon name="arrowRight" size={15} /></span>
      </Link>
    </article>
  );
}
