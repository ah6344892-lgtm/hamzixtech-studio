import { ImageResponse } from "next/og";
import site from "@/lib/site";
import { getCategory, getTool, tools } from "@/lib/tools";

// Per-tool share image (1200×630). Only the English variants are
// pre-rendered at build time (332 images); other locales reuse
// the same English image URL in their metadata, which keeps the
// build fast and the output small.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "HamzixTech Studio tool";

export function generateStaticParams() {
  return tools.map((tool) => ({ locale: "en", slug: tool.slug }));
}

export default async function OpengraphImage({ params }) {
  const { slug } = await params;
  const tool = getTool(slug);
  const name = tool ? tool.name : site.name;
  const category = tool ? getCategory(tool.category)?.name || "" : "";
  const desc = tool ? tool.shortDesc : site.tagline;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0b1020 0%, #1e1b4b 55%, #4c1d95 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #6366f1, #d946ef)",
              fontSize: 32,
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#ffffff">
              <path d="M12 1c.9 5.8 2.7 8.6 11 11-8.3 2.4-10.1 5.2-11 11-.9-5.8-2.7-8.6-11-11C9.3 9.6 11.1 6.8 12 1z" />
            </svg>
          </div>
          <div style={{ fontSize: 34, fontWeight: 800 }}>{site.name}</div>
          {category ? (
            <div
              style={{
                marginLeft: "auto",
                padding: "10px 22px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.14)",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              {category}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: name.length > 34 ? 64 : 78, fontWeight: 800, lineHeight: 1.08 }}>
            {name}
          </div>
          <div style={{ fontSize: 32, lineHeight: 1.35, color: "rgba(255,255,255,0.82)", maxWidth: 980 }}>
            {desc}
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 26, fontWeight: 700, color: "#c4b5fd" }}>
          <span>100% Free</span>
          <span>·</span>
          <span>No Sign-up</span>
          <span>·</span>
          <span>Runs in Your Browser</span>
        </div>
      </div>
    ),
    size
  );
}
