"use client";

// Homepage + blog search/filter, and the category-page tool
// browser (filter + sort + count). Receives already-localized
// tool data and labels from server components.
// Security: queries and recent searches render as React text
// nodes only — never innerHTML.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FavoriteButton } from "./personal-tools";
import { clearRecentSearches, readRecentSearches, saveRecentSearch } from "./ui-client";
import { CategoryIcon, Icon } from "./icons";
import { fetchSearchTools, normalizeSearchTools } from "@/lib/tool-search-data";

// Typo tolerance: a query word matches if it appears directly,
// or a haystack word is within edit distance 1 (2 for long
// words) — so "calcuator" and "imge" still find tools.
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

function matchScore(tool, q) {
  if (!q) return 1;
  const name = tool.name.toLowerCase();
  const haystack = [tool.name, tool.shortDesc, tool.enName || "", Array.isArray(tool.keywords) ? tool.keywords.join(" ") : tool.keywords || ""]
    .join(" ")
    .toLowerCase();
  if (name === q) return 120;
  if (name.startsWith(q)) return 90;
  if (name.includes(q)) return 70;
  if (haystack.includes(q)) return 45;
  const hayWords = haystack.split(/[^a-z0-9]+/).filter(Boolean);
  let score = 0;
  for (const word of q.split(/\s+/).filter(Boolean)) {
    if (haystack.includes(word)) score += 30;
    else if (word.length >= 4 && hayWords.some((hw) => editDistance(word, hw) <= (word.length > 7 ? 2 : 1))) score += 14;
    else return 0;
  }
  return score;
}

function ToolGridCard({ tool, labels, categoryName, showFavorite, showBadge = true, basePath = "" }) {
  return (
    <article className="tool-card" data-cat={tool.category}>
      {showFavorite && labels.addFavorite ? (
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
      <div className="tool-card-main">
        <span className="tool-card-top">
          <span className="icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={23} /></span>
          {tool.isNew && labels.newBadge ? <span className="new-badge">{labels.newBadge}</span> : null}
        </span>
        {showBadge && categoryName ? (
          <span className="badge" data-cat={tool.category}>{categoryName}</span>
        ) : null}
        <Link href={tool.href || `${basePath}/tools/${tool.slug}`} className="ct cl">{tool.name}</Link>
        <p>{tool.shortDesc}</p>
        {tool.meta ? <span className="guide-card-meta">{tool.meta}</span> : null}
        <span className="go" aria-hidden="true">{labels.cta} <Icon name="arrowRight" size={15} /></span>
      </div>
    </article>
  );
}

export default function HomeSearch({ tools: rawTools, categories, labels, mode = "tools", popular = [], basePath = "", dataUrl = "", totalTools = 0 }) {
  // Homepage passes only the first grid of tools inline; the full
  // 555-tool set loads from a static JSON file on first search
  // interaction (focus, typing, category tap, show more), keeping
  // the homepage HTML light. Blog/category callers pass everything
  // inline and never fetch.
  const [loadedTools, setLoadedTools] = useState(null);
  const [loadingTools, setLoadingTools] = useState(false);
  const tools = useMemo(
    () => loadedTools || normalizeSearchTools(rawTools),
    [loadedTools, rawTools]
  );
  const loadTools = useCallback(() => {
    if (!dataUrl || loadedTools || loadingTools) return;
    setLoadingTools(true);
    fetchSearchTools(dataUrl).then((data) => {
      if (data) setLoadedTools(data);
      setLoadingTools(false);
    });
  }, [dataUrl, loadedTools, loadingTools]);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [recent, setRecent] = useState([]);
  const [visibleCount, setVisibleCount] = useState(24);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      const initial = new URLSearchParams(window.location.search).get("q");
      if (initial) setQuery(initial);
    } catch {}
    if (mode === "tools") setRecent(readRecentSearches());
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
  }, [mode]);

  // Remember settled searches (debounced) for the recent list.
  useEffect(() => {
    if (mode !== "tools" || query.trim().length < 3) return undefined;
    const timer = setTimeout(() => {
      saveRecentSearch(query);
      setRecent(readRecentSearches());
    }, 1200);
    return () => clearTimeout(timer);
  }, [query, mode]);

  useEffect(() => { setVisibleCount(24); }, [query, activeCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools
      .filter((tool) => activeCategory === "all" || tool.category === activeCategory)
      .map((tool) => ({ tool, score: matchScore(tool, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => (q ? b.score - a.score : 0))
      .map((x) => x.tool);
  }, [tools, query, activeCategory]);

  const categoryName = (slug) => categories.find((c) => c.slug === slug)?.name || "";
  const shown = mode === "guides" ? filtered : filtered.slice(0, visibleCount);
  const searching = query.trim().length > 0 || activeCategory !== "all";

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
          onFocus={loadTools}
          onChange={(e) => { loadTools(); setQuery(e.target.value); }}
          onKeyDown={(e) => { if (e.key === "Escape") setQuery(""); }}
          placeholder={labels.placeholder}
          aria-label={labels.searchLabel}
          aria-keyshortcuts="/"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="search-clear"
            aria-label={labels.clearSearch || "Clear search"}
            onClick={() => { setQuery(""); inputRef.current?.focus(); }}
          >
            <Icon name="x" size={16} />
          </button>
        ) : null}
      </div>
      {mode === "tools" && labels.searchShortcut ? (
        <p className="search-shortcut"><kbd>/</kbd> {labels.searchShortcut} · <kbd>Ctrl K</kbd></p>
      ) : null}

      {mode === "tools" && !query && recent.length > 0 ? (
        <div className="recent-searches">
          <span className="recent-searches-label">
            <Icon name="clock" size={14} /> {labels.recentSearches || "Recent searches"}
          </span>
          {recent.map((item) => (
            <button key={item} type="button" className="recent-chip" onClick={() => setQuery(item)}>
              {item}
            </button>
          ))}
          <button
            type="button"
            className="recent-clear"
            onClick={() => { clearRecentSearches(); setRecent([]); }}
          >
            {labels.clearRecent || "Clear"}
          </button>
        </div>
      ) : null}

      <div className="chips" role="group" aria-label={labels.categories}>
        <button
          type="button"
          className={`chip${activeCategory === "all" ? " active" : ""}`}
          aria-pressed={activeCategory === "all"}
          onClick={() => { loadTools(); setActiveCategory("all"); }}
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
            onClick={() => { loadTools(); setActiveCategory(c.slug); }}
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
                {labels.showing.replace("{shown}", shown.length).replace("{total}", !loadedTools && !searching && totalTools ? totalTools : filtered.length)}
                {(!loadedTools && totalTools > shown.length) || filtered.length > shown.length ? labels.showingNote : "."}
              </p>
            )}
            <div className="grid search-grid">
              {shown.map((tool) => (
                <ToolGridCard
                  key={tool.slug}
                  tool={tool}
                  labels={labels}
                  categoryName={categoryName(tool.category)}
                  showFavorite={mode === "tools"}
                  basePath={basePath}
                />
              ))}
            </div>
            {mode === "tools" && (filtered.length > shown.length || (!loadedTools && totalTools > shown.length)) ? (
              <div className="show-more-row">
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => { loadTools(); setVisibleCount((n) => n + 24); }}
                >
                  {labels.showMore || "Show more tools"} ({(loadedTools ? filtered.length : totalTools || filtered.length) - shown.length})
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true"><Icon name="search" size={34} /></span>
            <p>{loadingTools ? labels.loadingTools || "Loading tools…" : labels.noResults.replace("{query}", query)}</p>
            {popular.length > 0 ? (
              <>
                <p className="empty-popular-label">{labels.tryPopular || "Try a popular tool:"}</p>
                <div className="chips empty-chips">
                  {popular.map((tool) => (
                    <Link key={tool.slug} href={tool.href} className="chip" data-cat={tool.category}>
                      <CategoryIcon slug={tool.category} size={15} /> {tool.name}
                    </Link>
                  ))}
                </div>
              </>
            ) : null}
            {searching ? (
              <button
                type="button"
                className="btn secondary small"
                onClick={() => { setQuery(""); setActiveCategory("all"); inputRef.current?.focus(); }}
              >
                {labels.clearSearch || "Clear search"}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Category page browser: filter + sort + live count ────────
   Server renders the full grid first (SEO/no-JS safe); the
   controls then filter/sort in the browser. */
export function CategoryBrowser({ tools: rawTools, labels, locale = "en" }) {
  const tools = useMemo(() => normalizeSearchTools(rawTools), [rawTools]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("default");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = tools
      .map((tool, index) => ({ tool, index, score: matchScore(tool, q) }))
      .filter((x) => x.score > 0);
    if (sort === "az") matched.sort((a, b) => a.tool.name.localeCompare(b.tool.name, locale));
    else if (sort === "za") matched.sort((a, b) => b.tool.name.localeCompare(a.tool.name, locale));
    else if (sort === "newest") matched.sort((a, b) => b.index - a.index);
    else if (q) matched.sort((a, b) => b.score - a.score);
    return matched.map((x) => x.tool);
  }, [tools, query, sort, locale]);

  return (
    <div>
      <div className="category-toolbar">
        <div className="category-filter">
          <span className="search-icon" aria-hidden="true"><Icon name="search" size={18} /></span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") setQuery(""); }}
            placeholder={labels.filterInCategory}
            aria-label={labels.filterInCategory}
            autoComplete="off"
          />
          {query ? (
            <button
              type="button"
              className="search-clear"
              aria-label={labels.clearSearch}
              onClick={() => setQuery("")}
            >
              <Icon name="x" size={15} />
            </button>
          ) : null}
        </div>
        <label className="category-sort">
          <span>{labels.sortBy}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={labels.sortBy}>
            <option value="default">{labels.sortDefault}</option>
            <option value="az">{labels.sortAZ}</option>
            <option value="za">{labels.sortZA}</option>
            <option value="newest">{labels.sortNewest}</option>
          </select>
        </label>
        <p className="category-count-live" role="status">
          {labels.showing.replace("{shown}", visible.length).replace("{total}", tools.length)}
        </p>
      </div>
      {visible.length > 0 ? (
        <div className="grid">
          {visible.map((tool) => (
            <ToolGridCard key={tool.slug} tool={tool} labels={labels} showFavorite showBadge={false} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true"><Icon name="search" size={34} /></span>
          <p>{labels.noResults.replace("{query}", query)}</p>
          <button type="button" className="btn secondary small" onClick={() => setQuery("")}>
            {labels.clearSearch}
          </button>
        </div>
      )}
    </div>
  );
}
