// Cloudflare Pages postbuild (static export only).
//
// English lives under app/[locale] with locale "en"; on Vercel the
// middleware rewrites clean root URLs (/, /tools/x) to /en/... .
// A static host has no middleware, so copy the exported /en tree
// to the output root: root URLs become real files. The /en copies
// stay too, and public/_redirects 301s /en/* to the clean URL.
// Root files that already exist (sitemap.xml, robots.txt, feed,
// public assets) are never overwritten.
import { cpSync, existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const out = join(process.cwd(), "out");
const en = join(out, "en");

if (!existsSync(en)) {
  console.error("[cloudflare-postbuild] out/en not found — static export failed?");
  process.exit(1);
}

let copied = 0;
let skipped = 0;
function copyTree(src, dest) {
  for (const entry of readdirSync(src)) {
    const from = join(src, entry);
    const to = join(dest, entry);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else if (existsSync(to)) {
      skipped++;
    } else {
      cpSync(from, to);
      copied++;
    }
  }
}
copyTree(en, out);

// The English homepage exports as en.html (sibling of en/), not
// en/index.html — it becomes the root index.
for (const [from, to] of [
  ["en.html", "index.html"],
  ["en.txt", "index.txt"],
]) {
  const src = join(out, from);
  const dest = join(out, to);
  if (existsSync(src) && !existsSync(dest)) {
    cpSync(src, dest);
    copied++;
  }
}

// Static 404: Cloudflare Pages serves /404.html automatically.
const root404 = join(out, "404.html");
if (!existsSync(root404)) {
  const en404 = join(en, "404.html");
  if (existsSync(en404)) {
    cpSync(en404, root404);
    copied++;
  } else {
    console.warn("[cloudflare-postbuild] no 404.html found in export");
  }
}

// Drop the /en source tree: root copies serve everything and
// _redirects 301s /en/* to the clean URL. This keeps the output
// well under Cloudflare Pages' 20,000-file free limit.
rmSync(en, { recursive: true, force: true });
rmSync(join(out, "en.html"), { force: true });
rmSync(join(out, "en.txt"), { force: true });

// Workers/Pages static assets: a directory like out/ur/ (nested
// locale pages) shadows its sibling out/ur.html, so /ur 404s.
// Give every such directory an index.html copy of the sibling
// page so /ur, /blog, /convert, /ur/blog ... all serve 200.
let indexed = 0;
function addIndexCopies(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (!statSync(full).isDirectory()) continue;
    const sibling = `${full}.html`;
    const index = join(full, "index.html");
    if (existsSync(sibling) && !existsSync(index)) {
      cpSync(sibling, index);
      indexed++;
    }
    addIndexCopies(full);
  }
}
addIndexCopies(out);

console.log(
  `[cloudflare-postbuild] copied ${copied} English files to root, skipped ${skipped} existing, removed /en source tree, added ${indexed} directory index.html copies`
);
