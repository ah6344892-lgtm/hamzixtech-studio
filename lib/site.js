// ─────────────────────────────────────────────────────────────
// SITE SETTINGS — change your brand here in ONE place.
// Everything (titles, header, footer, sitemap, metadata) reads
// from this file.
// ─────────────────────────────────────────────────────────────

export const site = {
  // Brand name shown in the header, titles and footer.
  name: "HamzixTech Studio",

  // Short tagline used on the homepage and in meta titles.
  tagline: "All-in-One Free Online Tools",

  // Default meta description for the homepage.
  description:
    "537 free online tools in 6 languages: writing, calculators, finance, SEO, image, PDF & developer tools. Fast, private, 100% free — no sign-up needed today.",

  // Public URL of the deployed site (no trailing slash).
  // Set NEXT_PUBLIC_SITE_URL in Vercel to your real domain.
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://hamzixtech-studio.vercel.app").replace(/\/$/, ""),

  // Contact email shown on the Contact page and in the footer.
  email: "ah9596685@gmail.com",

  // Social links (leave empty string to hide).
  social: {
    twitter: "",
    facebook: "",
    youtube: "",
    github: "",
  },
};

export default site;
