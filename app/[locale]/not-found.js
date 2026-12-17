import Link from "next/link";
import { categories, getTool, popularSlugs } from "@/lib/tools";
import ToolCard from "@/components/ToolCard";
import { CategoryIcon, Icon } from "@/components/icons";

// Note: not-found does not receive route params, so it renders in
// English with links to popular tools; localized 404 URLs still
// resolve here through the locale layout (correct lang/dir).
export const metadata = {
  title: "404 — Page Not Found | HamzixTech Studio",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const popular = popularSlugs.slice(0, 4).map(getTool).filter(Boolean);
  return (
    <div className="container">
      <div className="page-hero" style={{ textAlign: "center" }}>
        <h1><span className="title-icon" aria-hidden="true"><Icon name="compass" size={28} /></span> 404 — Page not found</h1>
        <p style={{ margin: "0 auto" }}>
          The page you are looking for does not exist or may have moved.
          صفحہ نہیں ملا۔ الصفحة غير موجودة. Page introuvable. Página no encontrada.
        </p>
      </div>
      <form action="/" method="get" role="search" style={{ maxWidth: 560, margin: "0 auto 30px", display: "flex", gap: 10 }}>
        <input type="search" name="q" placeholder="Search 555 free tools…" aria-label="Search tools" style={{ flex: 1 }} />
        <button type="submit" className="btn">Search</button>
      </form>
      <div className="chips" role="group" aria-label="Categories" style={{ marginBottom: 26 }}>
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="chip" data-cat={c.slug}>
            <CategoryIcon slug={c.slug} size={15} /> {c.name}
          </Link>
        ))}
      </div>
      <div className="grid">
        {popular.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} showCategory />
        ))}
      </div>
      <p style={{ textAlign: "center", paddingBottom: 40 }}>
        <Link className="btn" href="/"><Icon name="home" size={17} /> Back to all tools</Link>
      </p>
    </div>
  );
}
