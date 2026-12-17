// GitHub Pages postbuild (run only by .github/workflows/deploy-pages.yml,
// after the static export + Cloudflare postbuild in scripts/build.mjs).
//
// Why: the raw static export is ~2.2 GB, but a published GitHub Pages
// site may be no larger than 1 GB. This trims only the Pages copy;
// Vercel and Cloudflare builds are untouched.
//
// Trims, in order of size:
// 1. RSC payload .txt files (~680 MB). They only power client-side
//    soft navigation / prefetch; without them Next falls back to a
//    normal full-page load, which works fine on a static host.
//    Real text files (robots.txt, ads.txt, llms.txt, security.txt)
//    have no sibling .html and are kept.
// 2. Directory index.html copies (~107 MB) added for Workers asset
//    routing. GitHub Pages serves /ur from ur.html itself
//    (extensionless URLs), so the copies are redundant there.
// 3. Per-tool opengraph-image files (~108 MB, 537 PNGs). Social
//    preview meta is rewritten to the shared /og-image.png.
// 4. Embed widget pages (~95 MB, noindex). Dropped on Pages only;
//    embed codes will 404 there (they still work on Cloudflare).
// 5. Blog guide pages (~3,222 pages) are made fully static: the
//    inline RSC payload and Next.js script tags are removed, so
//    they render as plain HTML. Content, styling and links are
//    unchanged; header menu/search/theme toggles are inert on
//    guide pages only. Tool, home, category and convert pages
//    keep full hydration and interactivity.
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";

const out = join(process.cwd(), "out");
if (!existsSync(join(out, "index.html"))) {
  console.error("[github-pages-postbuild] out/index.html not found — build first");
  process.exit(1);
}

let removedFiles = 0;
let removedBytes = 0;
function remove(path) {
  removedBytes += statSync(path).size;
  rmSync(path, { force: true });
  removedFiles++;
}

function walk(dir, fn) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, fn);
    else fn(full);
  }
}

// 1 + 2: RSC .txt payloads and redundant directory index copies.
walk(out, (file) => {
  if (file.endsWith(".txt")) {
    const siblingHtml = file.slice(0, -4) + ".html";
    if (existsSync(siblingHtml)) remove(file);
  }
});
const keepIndex = new Set([
  "ur", "ar", "fr", "es", "roman-urdu", "blog", "convert", "category",
  "ur/blog", "ar/blog", "fr/blog", "es/blog", "roman-urdu/blog",
  "ur/convert", "ar/convert", "fr/convert", "es/convert", "roman-urdu/convert",
]);
(function dropIndexCopies(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (!statSync(full).isDirectory()) continue;
    const index = join(full, "index.html");
    // Keep section indexes (locale roots, /blog, /convert, /ur/blog
    // ...) so trailing-slash URLs like /ur/ also serve; all other
    // copies are redundant on GitHub Pages.
    const rel = relative(out, full).split(sep).join("/");
    if (!keepIndex.has(rel) && existsSync(index) && existsSync(`${full}.html`)) {
      remove(index);
    }
    dropIndexCopies(full);
  }
})(out);

// 3: per-tool OG images -> shared og-image.png (meta + image sitemap).
walk(out, (file) => {
  if (file.endsWith(`${sep}opengraph-image`)) remove(file);
});
const ogPattern = /https:\/\/hamzixtechstudio\.dpdns\.org\/tools\/[a-z0-9-]+\/opengraph-image/g;
let ogRewritten = 0;
walk(out, (file) => {
  if (!file.endsWith(".html") && !file.endsWith("image-sitemap.xml")) return;
  const html = readFileSync(file, "utf8");
  if (!ogPattern.test(html)) return;
  ogPattern.lastIndex = 0;
  writeFileSync(
    file,
    html.replace(ogPattern, "https://hamzixtechstudio.dpdns.org/og-image.png")
  );
  ogRewritten++;
});

// 4: embed pages (noindex feature, Pages copy only).
for (const dir of ["embed", "ur/embed", "ar/embed", "fr/embed", "es/embed", "roman-urdu/embed"]) {
  const full = join(out, dir);
  if (existsSync(full)) {
    walk(full, (file) => {
      removedBytes += statSync(file).size;
      removedFiles++;
    });
    rmSync(full, { recursive: true, force: true });
  }
}

// 5: blog guide pages -> plain static HTML (no RSC payload / Next JS).
let staticGuides = 0;
let guideBytesSaved = 0;
walk(out, (file) => {
  const rel = relative(out, file).split(sep).join("/");
  if (!/(^|\/)blog\/(?!index\.html$)[^/]+\.html$/.test(rel)) return;
  const html = readFileSync(file, "utf8");
  const stripped = html
    .replace(/<script>self\.__next_f[\s\S]*?<\/script>/g, "")
    .replace(/<script[^>]+src="\/_next\/[^>]*><\/script>/g, "")
    .replace(/<link[^>]+href="\/_next\/[^>]*as="script"[^>]*>/g, "");
  if (stripped !== html) {
    guideBytesSaved += html.length - stripped.length;
    writeFileSync(file, stripped);
    staticGuides++;
  }
});

// GitHub Pages markers: .nojekyll keeps _next/ assets servable;
// CNAME records the custom domain in the artifact.
writeFileSync(join(out, ".nojekyll"), "");
writeFileSync(join(out, "CNAME"), "hamzixtechstudio.dpdns.org\n");

// Final size report (Pages limit: 1 GB published site).
let totalBytes = 0;
let totalFiles = 0;
walk(out, (file) => {
  totalBytes += statSync(file).size;
  totalFiles++;
});
console.log(
  `[github-pages-postbuild] removed ${removedFiles} files ` +
    `(${(removedBytes / 1048576).toFixed(0)} MB), rewrote OG meta in ${ogRewritten} files, ` +
    `static guides ${staticGuides} (saved ${(guideBytesSaved / 1048576).toFixed(0)} MB)`
);
console.log(
  `[github-pages-postbuild] final out: ${totalFiles} files, ` +
    `${(totalBytes / 1048576).toFixed(0)} MB (GitHub Pages limit 1024 MB)`
);
if (totalBytes > 1024 * 1048576) {
  console.error("[github-pages-postbuild] WARNING: output still over 1 GB");
  process.exit(1);
}
