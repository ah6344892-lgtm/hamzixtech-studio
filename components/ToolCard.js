import Link from "next/link";
import { getCategory, tools } from "@/lib/tools";
import { getUi, localePath, localizedCategory, localizedTool } from "@/lib/i18n";
import { FavoriteButton } from "./personal-tools";
import { CategoryIcon, Icon } from "./icons";

// Newest additions sit at the end of the tools data (expansion
// sets are appended), so the last 24 tools carry a "New" badge.
export const NEW_TOOL_SLUGS = new Set(tools.slice(-24).map((tool) => tool.slug));
export const isNewTool = (slug) => NEW_TOOL_SLUGS.has(slug);

export default function ToolCard({ tool, locale = "en", showCategory = false }) {
  const t = getUi(locale);
  const category = getCategory(tool.category);
  const local = localizedTool(tool, locale);
  const isNew = isNewTool(tool.slug);
  return (
    <article className="tool-card" data-cat={tool.category}>
      <FavoriteButton
        slug={tool.slug}
        labels={{
          add: t.addFavorite,
          remove: t.removeFavorite,
          saved: t.favoriteSaved,
          removed: t.favoriteRemoved,
        }}
      />
      <div className="tool-card-main">
        <span className="tool-card-top">
          <span className="icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={23} /></span>
          {isNew ? <span className="new-badge">{t.newBadge}</span> : null}
        </span>
        {showCategory && category ? (
          <span className="badge" data-cat={tool.category}>{localizedCategory(category, locale).name}</span>
        ) : null}
        <Link href={localePath(locale, `/tools/${tool.slug}`)} className="ct cl">{local.name}</Link>
        <p>{local.desc}</p>
        <span className="go" aria-hidden="true">{t.useTool} <Icon name="arrowRight" size={15} /></span>
      </div>
    </article>
  );
}
