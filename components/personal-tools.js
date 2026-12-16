"use client";

// Favorites + recently used tools, stored only in the visitor's
// browser (localStorage). No account, no tracking, no server.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CategoryIcon, Icon } from "./icons";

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

export function showToast(message) {
  try {
    window.dispatchEvent(new CustomEvent("ht-toast", { detail: { message } }));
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

function PersonalCard({ tool, labels }) {
  return (
    <article className="tool-card">
      <FavoriteButton slug={tool.slug} labels={labels} />
      <Link href={tool.href} className="tool-card-main">
        <span className="icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={23} /></span>
        {tool.categoryName ? <span className="badge">{tool.categoryName}</span> : null}
        <h3>{tool.name}</h3>
        <p>{tool.shortDesc}</p>
        <span className="go">{labels.cta} <Icon name="arrowRight" size={15} /></span>
      </Link>
    </article>
  );
}

export function PersonalToolSections({ tools, labels }) {
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);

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

  if (!favoriteTools.length && !recentTools.length) return null;

  return (
    <>
      {favoriteTools.length > 0 && (
        <section className="section personal-section" aria-labelledby="favorite-tools">
          <div className="section-head">
            <h2 id="favorite-tools"><span className="section-icon" aria-hidden="true"><Icon name="heart" size={20} /></span> {labels.favoriteTools}</h2>
          </div>
          <div className="grid">
            {favoriteTools.map((tool) => (
              <PersonalCard key={tool.slug} tool={tool} labels={labels} />
            ))}
          </div>
        </section>
      )}
      {recentTools.length > 0 && (
        <section className="section personal-section" aria-labelledby="recent-tools">
          <div className="section-head">
            <h2 id="recent-tools"><span className="section-icon" aria-hidden="true"><Icon name="clock" size={20} /></span> {labels.recentTools}</h2>
          </div>
          <div className="grid">
            {recentTools.map((tool) => (
              <PersonalCard key={tool.slug} tool={tool} labels={labels} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
