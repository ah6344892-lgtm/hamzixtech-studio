"use client";

// Favorites + recently used tools, stored only in the visitor's
// browser (localStorage). No account, no tracking, no server.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CategoryIcon, Icon } from "./icons";
import { fetchSearchTools, normalizeSearchTools } from "@/lib/tool-search-data";

const FAVORITES_KEY = "ht-favorite-tools";
const RECENT_KEY = "ht-recent-tools";

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {}
}

export function showToast(message, type = "success") {
  try {
    window.dispatchEvent(new CustomEvent("ht-toast", { detail: { message, type } }));
  } catch {}
}

export function FavoriteButton({ slug, labels }) {
  const [favorite, setFavorite] = useState(false);
  const [popping, setPopping] = useState(false);
  const popTimer = useRef(null);

  useEffect(() => () => clearTimeout(popTimer.current), []);

  useEffect(() => {
    const sync = () => setFavorite(readList(FAVORITES_KEY).includes(slug));
    sync();
    window.addEventListener("ht-favorites-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("ht-favorites-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  const toggle = () => {
    const current = readList(FAVORITES_KEY);
    const next = favorite ? current.filter((x) => x !== slug) : [slug, ...current];
    writeList(FAVORITES_KEY, next);
    setFavorite(!favorite);
    // Heart pop micro-interaction (CSS animation, reduced-motion safe).
    setPopping(false);
    requestAnimationFrame(() => setPopping(true));
    clearTimeout(popTimer.current);
    popTimer.current = setTimeout(() => setPopping(false), 500);
    window.dispatchEvent(new Event("ht-favorites-changed"));
    showToast(favorite ? labels.removed : labels.saved);
  };

  return (
    <button
      type="button"
      className={`favorite-btn${favorite ? " active" : ""}${popping ? " pop" : ""}`}
      onClick={toggle}
      aria-pressed={favorite}
      aria-label={favorite ? labels.remove : labels.add}
      title={favorite ? labels.remove : labels.add}
    >
      <Icon name="heart" size={19} className={favorite ? "heart-filled" : ""} />
    </button>
  );
}

export function ToolVisitTracker({ slug }) {
  useEffect(() => {
    const current = readList(RECENT_KEY).filter((x) => x !== slug);
    writeList(RECENT_KEY, [slug, ...current].slice(0, 12));
  }, [slug]);
  return null;
}

function PersonalCard({ tool, labels, basePath = "", categoryNames = {} }) {
  return (
    <article className="tool-card" data-cat={tool.category}>
      <FavoriteButton slug={tool.slug} labels={labels} />
      <div className="tool-card-main">
        <span className="tool-card-top">
          <span className="icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={23} /></span>
          {tool.isNew && labels.newBadge ? <span className="new-badge">{labels.newBadge}</span> : null}
        </span>
        {(tool.categoryName || categoryNames[tool.category]) ? <span className="badge" data-cat={tool.category}>{tool.categoryName || categoryNames[tool.category]}</span> : null}
        <Link href={tool.href || `${basePath}/tools/${tool.slug}`} className="ct cl">{tool.name}</Link>
        <p>{tool.shortDesc}</p>
        <span className="go" aria-hidden="true">{labels.cta} <Icon name="arrowRight" size={15} /></span>
      </div>
    </article>
  );
}

export function PersonalToolSections({ tools: rawTools, labels, basePath = "", categoryNames = {}, dataUrl = "", knownSlugsCsv = "" }) {
  const [loadedTools, setLoadedTools] = useState(null);
  const tools = loadedTools || normalizeSearchTools(rawTools);
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);

  // Full tool data is only needed when this visitor actually has
  // favorites/recent tools to show; fetch it then (shared cache
  // with HomeSearch, service-worker cached for offline).
  useEffect(() => {
    if (dataUrl && !loadedTools && (favorites.length || recent.length)) {
      fetchSearchTools(dataUrl).then((data) => { if (data) setLoadedTools(data); });
    }
  }, [dataUrl, loadedTools, favorites, recent]);

  useEffect(() => {
    const sync = () => {
      setFavorites(readList(FAVORITES_KEY));
      setRecent(readList(RECENT_KEY));
    };
    sync();
    window.addEventListener("ht-favorites-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("ht-favorites-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const bySlug = new Map(tools.map((tool) => [tool.slug, tool]));
  const favoriteTools = favorites.map((slug) => bySlug.get(slug)).filter(Boolean).slice(0, 8);
  const recentTools = recent.map((slug) => bySlug.get(slug)).filter(Boolean).slice(0, 8);
  const knownSlugs = knownSlugsCsv ? new Set(knownSlugsCsv.split(",")) : new Set(bySlug.keys());

  const clearHistory = () => {
    writeList(RECENT_KEY, []);
    setRecent([]);
    showToast(labels.historyCleared || "History cleared", "info");
  };

  if (!favoriteTools.length && !recentTools.length) {
    // Slim bar so import stays discoverable on a new device.
    return (
      <section className="section personal-section personal-empty" aria-label={labels.favoriteTools}>
        <PersonalToolbar labels={labels} knownSlugs={knownSlugs} hasFavorites={false} />
      </section>
    );
  }

  return (
    <>
      {favoriteTools.length > 0 && (
        <section className="section personal-section" aria-labelledby="favorite-tools">
          <div className="section-head">
            <h2 id="favorite-tools">
              <span className="section-icon" aria-hidden="true"><Icon name="heart" size={20} /></span> {labels.favoriteTools}
              <span className="section-count">{favorites.length}</span>
            </h2>
          </div>
          <PersonalToolbar labels={labels} knownSlugs={knownSlugs} hasFavorites />
          <div className="grid">
            {favoriteTools.map((tool) => (
              <PersonalCard key={tool.slug} tool={tool} labels={labels} basePath={basePath} categoryNames={categoryNames} />
            ))}
          </div>
        </section>
      )}
      {recentTools.length > 0 && (
        <section className="section personal-section" aria-labelledby="recent-tools">
          <div className="section-head">
            <h2 id="recent-tools">
              <span className="section-icon" aria-hidden="true"><Icon name="clock" size={20} /></span> {labels.recentTools}
              <span className="section-count">{recent.length}</span>
            </h2>
            <button type="button" className="view-all personal-clear" onClick={clearHistory}>
              {labels.clearHistory || "Clear history"}
            </button>
          </div>
          {favoriteTools.length === 0 ? (
            <PersonalToolbar labels={labels} knownSlugs={knownSlugs} hasFavorites={false} />
          ) : null}
          <div className="grid">
            {recentTools.map((tool) => (
              <PersonalCard key={tool.slug} tool={tool} labels={labels} basePath={basePath} categoryNames={categoryNames} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/* ── v7: favorites export / import + history controls ─────────
   Security: import accepts only small JSON files (256 KB cap),
   parses defensively, keeps only well-formed slugs that exist
   in the known tool list, caps the count, and renders nothing
   from the file as HTML. Export is a local Blob download —
   no data is sent anywhere. */
const IMPORT_MAX_BYTES = 256 * 1024;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;

function exportFavorites(labels) {
  const payload = {
    app: "hamzixtech-studio",
    version: 1,
    exportedAt: new Date().toISOString(),
    favorites: readList(FAVORITES_KEY),
    recent: readList(RECENT_KEY),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hamzixtech-favorites.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(labels.favoritesExported || "Favorites exported as JSON");
}

async function importFavorites(file, knownSlugs, labels) {
  const fail = () => showToast(labels.favoritesImportError || "That file is not a valid favorites export.", "error");
  if (!file || file.size > IMPORT_MAX_BYTES) return fail();
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    return fail();
  }
  const rawList = Array.isArray(parsed) ? parsed : parsed?.favorites;
  if (!Array.isArray(rawList)) return fail();
  const clean = [];
  for (const item of rawList.slice(0, 500)) {
    if (typeof item === "string" && SLUG_PATTERN.test(item) && knownSlugs.has(item) && !clean.includes(item)) {
      clean.push(item);
    }
  }
  if (!clean.length) return fail();
  const merged = [...clean, ...readList(FAVORITES_KEY).filter((slug) => !clean.includes(slug))].slice(0, 500);
  writeList(FAVORITES_KEY, merged);
  window.dispatchEvent(new Event("ht-favorites-changed"));
  showToast(labels.favoritesImported || "Favorites imported");
  return undefined;
}

function PersonalToolbar({ labels, knownSlugs, hasFavorites }) {
  const fileRef = useRef(null);
  return (
    <div className="personal-toolbar">
      <p className="personal-note">{labels.personalNote}</p>
      <div className="btn-row">
        {hasFavorites ? (
          <button type="button" className="btn secondary small" onClick={() => exportFavorites(labels)}>
            {labels.exportFavorites}
          </button>
        ) : null}
        <button type="button" className="btn secondary small" onClick={() => fileRef.current?.click()}>
          {labels.importFavorites}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label={labels.importFavorites}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) importFavorites(file, knownSlugs, labels);
          }}
        />
      </div>
    </div>
  );
}
