// Homepage search data is sent as compact tuples to keep the
// homepage HTML/RSC payload small (555 tools x repeated object
// keys cost ~25 KB). Tuple shape:
// [slug, name, shortDesc, category, keywords, enName, isNew]
// Other callers (blog guides, category browser) still pass plain
// objects; those pass through unchanged.
export function normalizeSearchTools(list) {
  if (!Array.isArray(list)) return [];
  return list.map((entry) => {
    if (!Array.isArray(entry)) return entry;
    const [slug, name, shortDesc, category, keywords, enName, isNew] = entry;
    return {
      slug,
      name,
      shortDesc,
      category,
      keywords: keywords || "",
      ...(enName ? { enName } : {}),
      ...(isNew ? { isNew: true } : {}),
    };
  });
}

// Fetch + normalize the per-locale search tuples, cached per URL
// so HomeSearch and PersonalToolSections share one request.
const searchToolsCache = new Map();
export function fetchSearchTools(url) {
  if (!url) return Promise.resolve(null);
  if (!searchToolsCache.has(url)) {
    searchToolsCache.set(
      url,
      fetch(url)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => (Array.isArray(data) ? normalizeSearchTools(data) : null))
        .catch(() => null)
    );
  }
  return searchToolsCache.get(url);
}
