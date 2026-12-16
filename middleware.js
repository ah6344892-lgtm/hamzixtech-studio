import { NextResponse } from "next/server";

// English is the default language and keeps clean root URLs
// (/, /tools/word-counter). Internally those requests are
// rewritten to the /en route tree. Urdu, Arabic, French and
// Spanish use visible prefixes: /ur, /ar, /fr, /es.
const PREFIXED = ["ur", "ar", "fr", "es", "roman-urdu"];

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (PREFIXED.includes(first)) return NextResponse.next();

  if (first === "en") {
    // /en/... → canonical root URL
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!_next/|api/|favicon\\.svg|og-image\\.png|icons/|manifest\\.webmanifest|sitemap\\.xml|robots\\.txt|.*\\..*).*)",
  ],
};
