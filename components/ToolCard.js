import Link from "next/link";
import { getCategory } from "@/lib/tools";
import { getUi, localePath, localizedCategory, localizedTool } from "@/lib/i18n";
import { FavoriteButton } from "./personal-tools";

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
        <span className="icon" aria-hidden="true">{tool.icon}</span>
        {showCategory && category ? (
          <span className="badge">{localizedCategory(category, locale).name}</span>
        ) : null}
        <h3>{local.name}</h3>
        <p>{local.desc}</p>
        <span className="go">{t.useTool} →</span>
      </Link>
    </article>
  );
}
