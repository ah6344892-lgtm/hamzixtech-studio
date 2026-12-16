// Build wrapper for dual deploy (Vercel + Cloudflare Pages).
// - Vercel / local: plain `next build` (middleware + headers()).
// - Cloudflare Pages (CF_PAGES=1 is set automatically there, or
//   STATIC_EXPORT=1): static export, then postbuild copies the
//   English /en tree to the root so clean root URLs are real
//   files (no middleware on a static host).
import { spawnSync } from "node:child_process";

const isCloudflare =
  process.env.CF_PAGES === "1" ||
  process.env.STATIC_EXPORT === "1" ||
  process.argv.includes("--cloudflare");

function run(args, env = process.env) {
  const result = spawnSync("npx", args, {
    stdio: "inherit",
    env,
    shell: process.platform === "win32",
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (isCloudflare) {
  console.log("[build] Cloudflare Pages mode: static export");
  run(["next", "build"], { ...process.env, CF_PAGES: "1" });
  const post = spawnSync("node", ["scripts/cloudflare-postbuild.mjs"], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (post.status !== 0) process.exit(post.status ?? 1);
} else {
  run(["next", "build"]);
}
