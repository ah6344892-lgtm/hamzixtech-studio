// Consistent inline SVG icon set (stroke style, currentColor).
// Replaces emoji icons for a professional look in both themes.

const paths = {
  sparkles: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15zM5 15l.8 2.2L8 18l-2.2.8L5 21l-.8-2.2L2 18l2.2-.8L5 15z",
  type: "M4 7V5h16v2M12 5v14M9 19h6",
  calculator: "M6 3h12a1 1 0 011 1v16a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 19h.01M12 19h.01M15.5 19h.01",
  wallet: "M3 7a2 2 0 012-2h13a1 1 0 011 1v2M3 7v10a2 2 0 002 2h15a1 1 0 001-1v-8a1 1 0 00-1-1H5a2 2 0 01-2-2zM16.5 14h.01",
  heartPulse: "M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0112 6a4.6 4.6 0 018 3.8c0 5.7-8 10.7-8 10.7zM6.5 12h3l1.5-3 2 5 1.5-2h3",
  repeat: "M17 3l3 3-3 3M20 6H8a4 4 0 00-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 004-4v-1",
  code: "M8 6l-6 6 6 6M16 6l6 6-6 6",
  chart: "M4 20V10M10 20V4M16 20v-8M22 20H2",
  image: "M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 16l5-5 3 3 3-3 5 5M9 9h.01",
  shapes: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 18l9 5 9-5",
  film: "M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4",
  file: "M7 3h7l5 5v12a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zM14 3v5h5M9.5 13h5M9.5 17h5",
  search: "M11 5a6 6 0 104.2 10.2L20 20M11 5a6 6 0 016 6 6 6 0 01-6 6 6 6 0 01-6-6 6 6 0 016-6z",
  sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z",
  menu: "M4 7h16M4 12h16M4 17h16",
  x: "M6 6l12 12M18 6L6 18",
  chevronDown: "M6 9l6 6 6-6",
  arrowRight: "M4 12h15M13 6l6 6-6 6",
  arrowUp: "M12 20V5M6 11l6-6 6 6",
  check: "M4.5 12.5l5 5L19.5 7",
  lock: "M7 11V8a5 5 0 0110 0v3M6 11h12a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8a1 1 0 011-1zM12 15.5h.01",
  zap: "M13 2L4.5 13.5H11L9.5 22 19 10h-6.5L13 2z",
  target: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 17a5 5 0 100-10 5 5 0 000 10zM12 13a1 1 0 100-2 1 1 0 000 2z",
  gift: "M4 11h16v9a1 1 0 01-1 1H5a1 1 0 01-1-1v-9zM3 7h18v4H3zM12 7v14M12 7a3 3 0 113-3c0 2-3 3-3 3zM12 7a3 3 0 10-3-3c0 2 3 3 3 3z",
  book: "M5 4a1 1 0 011-1h13v16H6a1 1 0 00-1 1V4zM5 19a1 1 0 011-1h13",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  home: "M4 11l8-7 8 7M6 9.5V20a1 1 0 001 1h10a1 1 0 001-1V9.5M10 21v-6h4v6",
  heart: "M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0112 6a4.6 4.6 0 018 3.8c0 5.7-8 10.7-8 10.7z",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3.5 2",
  calendar: "M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1zM4 10h16M8 3v4M16 3v4",
  pen: "M17 3.5l3.5 3.5L9 18.5H5.5V15L17 3.5zM14.5 6L18 9.5",
  compass: "M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5 5-2z",
  mail: "M4 6h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1zM3.5 7l8.5 6 8.5-6",
  link: "M10 14a4 4 0 005.7 0l3-3a4 4 0 10-5.7-5.7l-1.5 1.5M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 105.7 5.7l1.5-1.5",
  flame: "M12 21c-4 0-7-2.8-7-6.5 0-2.5 1.4-4.6 2.8-6.3.5 1 1.2 1.8 2.2 2.3C9.6 7.6 10.8 4.6 14 3c-.3 2.8.7 4.4 2 6.2 1.2 1.6 2 3.2 2 5.3C18 18.2 16 21 12 21z",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
  help: "M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5A2.5 2.5 0 1112 12v1.5M12 17h.01",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14",
  wrench: "M14.5 6.5a4 4 0 015.3-3.8l-2.9 2.9 1.1 2.7 3.2-.7a4 4 0 01-5.2 4.6L8 20.1a2 2 0 01-2.8-2.8l7.9-7.9a4 4 0 011.4-2.9z",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
};

export function Icon({ name, size = 20, className = "", strokeWidth = 1.9 }) {
  const d = paths[name] || paths.sparkles;
  return (
    <svg
      className={`svg-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}

export const categoryIcons = {
  "smart-tools": "sparkles",
  "text-tools": "type",
  calculators: "calculator",
  "finance-tools": "wallet",
  "health-tools": "heartPulse",
  converters: "repeat",
  "developer-tools": "code",
  "seo-tools": "chart",
  "image-tools": "image",
  generators: "shapes",
  "media-tools": "film",
  "pdf-tools": "file",
};

export function CategoryIcon({ slug, size = 22 }) {
  return <Icon name={categoryIcons[slug] || "sparkles"} size={size} />;
}

// Gear Spark logo (boss-chosen, no letter H). Theme-aware: the
// gear gradient works on light and dark; the centre disc follows
// the surface colour via CSS (.logo-center in globals.css), and
// the wordmark next to it uses var(--text).
// idSuffix keeps the gradient ids unique per instance: Header
// and Footer both render this on every page, and duplicate
// ht-gear/ht-spark ids are invalid HTML (browsers resolve
// url(#…) to the first match, so the footer logo silently
// depended on the header's defs). A prop suffix is used instead
// of useId so this stays a plain server component.
export function LogoMark({ size = 38, idSuffix = "logo" }) {
  const suffix = String(idSuffix).replace(/[^a-zA-Z0-9_-]/g, "") || "logo";
  const gearId = `ht-gear-${suffix}`;
  const sparkId = `ht-spark-${suffix}`;
  return (
    <svg
      className="logo-mark-svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
      style={{ width: size, height: size, flex: "none" }}
    >
      <defs>
        <linearGradient id={gearId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#312e81" />
          <stop offset=".45" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id={sparkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#0891b2" />
        </linearGradient>
      </defs>
      <path d="M444.0 256.0 L443.2 273.7 L480.8 294.0 L472.1 328.7 L429.3 328.9 L418.8 350.0 L409.2 364.9 L431.7 401.3 L406.8 427.0 L369.7 405.7 L350.0 418.8 L334.3 426.9 L335.5 469.7 L301.1 479.5 L279.6 442.5 L256.0 444.0 L238.3 443.2 L218.0 480.8 L183.3 472.1 L183.1 429.3 L162.0 418.8 L147.1 409.2 L110.7 431.7 L85.0 406.8 L106.3 369.7 L93.2 350.0 L85.1 334.3 L42.3 335.5 L32.5 301.1 L69.5 279.6 L68.0 256.0 L68.8 238.3 L31.2 218.0 L39.9 183.3 L82.7 183.1 L93.2 162.0 L102.8 147.1 L80.3 110.7 L105.2 85.0 L142.3 106.3 L162.0 93.2 L177.7 85.1 L176.5 42.3 L210.9 32.5 L232.4 69.5 L256.0 68.0 L273.7 68.8 L294.0 31.2 L328.7 39.9 L328.9 82.7 L350.0 93.2 L364.9 102.8 L401.3 80.3 L427.0 105.2 L405.7 142.3 L418.8 162.0 L426.9 177.7 L469.7 176.5 L479.5 210.9 L442.5 232.4 Z" fill={`url(#${gearId})`} />
      <circle className="logo-center" cx="256" cy="256" r="132" />
      <path d="M256 162c10 52 42 84 94 94-52 10-84 42-94 94-10-52-42-84-94-94 52-10 84-42 94-94z" fill={`url(#${sparkId})`} />
    </svg>
  );
}
