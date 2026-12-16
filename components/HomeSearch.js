"use client";

// Homepage + blog search/filter. Receives already-localized tool
// data and labels from the server component.

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FavoriteButton } from "./personal-tools";
import { CategoryIcon, Icon } from "./icons";

export default function HomeSearch({ tools, categories, labels, mode = "tools" }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      const initial = new URLSearchParams(window.location.search).get("q");
      if (initial) setQuery(initial);
    } catch {}
    const onKeyDown = (event) => {
      const target = event.target;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (activeCategory !== "all" && tool.category !== activeCategory) return false;
      if (!q) return true;
      const haystack = [tool.name, tool.shortDesc, tool.enName || "", Array.isArray(tool.keywords) ? tool.keywords.join(" ") : tool.keywords || ""]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [tools, query, activeCategory]);

  const categoryName = (slug) => categories.find((c) => c.slug === slug)?.name || "";
  const shown = mode === "guides" ? filtered : filtered.slice(0, 24);

  return (
    <div>
      <div className="search-wrap">
        <span className="search-icon" aria-hidden="true"><Icon name="search" size={20} /></span>
        <input
          ref={inputRef}
          id={mode === "tools" ? "tool-search" : undefined}
          className="search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={labels.placeholder}
          aria-label={labels.searchLabel}
          aria-keyshortcuts="/"
          autoComplete="off"
        />
      </div>
      {mode === "tools" && labels.searchShortcut ? (
        <p className="search-shortcut"><kbd>/</kbd> {labels.searchShortcut}</p>
      ) : null}

      <div className="chips" role="group" aria-label={labels.categories}>
        <button
          type="button"
          className={`chip${activeCategory === "all" ? " active" : ""}`}
          aria-pressed={activeCategory === "all"}
          onClick={() => setActiveCategory("all")}
        >
          <Icon name="sparkles" size={15} /> {labels.all}
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            data-cat={c.slug}
            className={`chip${activeCategory === c.slug ? " active" : ""}`}
            aria-pressed={activeCategory === c.slug}
            onClick={() => setActiveCategory(c.slug)}
          >
            <CategoryIcon slug={c.slug} size={15} /> {c.name}
          </button>
        ))}
      </div>

      <div className="search-results">
      {filtered.length > 0 ? (
        <>
          {mode === "tools" && (
            <p className="search-results-meta" role="status">
              {labels.showing.replace("{shown}", shown.length).replace("{total}", filtered.length)}
              {filtered.length > 24 ? labels.showingNote : "."}
            </p>
          )}
          <div className="grid search-grid">
            {shown.map((tool) => (
              <article key={tool.slug} className="tool-card">
                {mode === "tools" && labels.addFavorite ? (
                  <FavoriteButton
                    slug={tool.slug}
                    labels={{
                      add: labels.addFavorite,
                      remove: labels.removeFavorite,
                      saved: labels.favoriteSaved,
                      removed: labels.favoriteRemoved,
                    }}
                  />
                ) : null}
                <Link href={tool.href} className="tool-card-main">
                  <span className="icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={23} /></span>
                  <span className="badge" data-cat={tool.category}>{categoryName(tool.category)}</span>
                  <h3>{tool.name}</h3>
                  <p>{tool.shortDesc}</p>
                  {tool.meta ? <span className="guide-card-meta">{tool.meta}</span> : null}
                  <span className="go">{labels.cta} <Icon name="arrowRight" size={15} /></span>
                </Link>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true"><Icon name="search" size={34} /></span>{labels.noResults.replace("{query}", query)}
        </div>
      )}
      </div>
    </div>
  );
}
